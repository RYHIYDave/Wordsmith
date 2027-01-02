## THE FIRST WORD AND THE FIRST MELD, SHOWN AT THE WORDSMITH (word_lesson.gd, meld_lesson.gd): `--only=smithlessons --shots=<dir> --phone=1266x585 --touch=1 --lesson=word|meld --part=...`, by
## touches as a phone sends them, with the hands of the armourer's check (check_burn_tut.gd).
##   walk: the whole of it with `--heroes=`, each of its ends.
##   more: NOT NOW three times; SKIP at every step; the app closed at every step and opened again; the player's second hero; an older hero; no runedust; one at a time; PROMPTS off; keys and
##     a controller. `--some=1,2` only these of its parts.
##   pairs: every hero's two words, their meld on the Meldstone, the lesson's texts; and who has had two words before.
##   still: ten seconds beside him, not used: nothing opens; the app closed before his talk, between its two panels, on his question, after SHOW ME and after NOT NOW.
##   screens: this screen (`--name=`, `--heroes=`, `--held=`): every step's boxes whole, on nothing lit, none over another. steps: a picture of each. film: both lessons (with `--write-movie`).
## Last line: "SMITH <lesson> <part>: N checks, M wrong".
extends "res://scripts/check_burn_tut.gd"

const PR := preload("res://scripts/portal_run.gd")
const Iso := preload("res://scripts/iso.gd")
const TownTalk := preload("res://scripts/town_talk.gd")

var lesson := "word"
## (how the word's hero stands: his level, so whether the slot behind is open)
var both := false


func _line(ok: bool, what: String) -> bool:
	n += 1
	if not ok:
		bad.append(n)
	print("SMITH %s %s %02d %s: %s" % [lesson, part, n, "OK" if ok else "WRONG", what])
	return ok


func _forge() -> Vector2:
	return M.town.smith_at()


func _use() -> void:
	await super()
	await _until(func(): return M.talk_up() or inv.visible, 20)


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	loot = M.loot
	inv = M._inv
	lesson = M._arg("lesson") if M._arg("lesson") != "" else "word"
	B = M.word_lesson if lesson == "word" else M.meld_lesson
	part = M._arg("part") if M._arg("part") != "" else "walk"
	film = part == "film"
	M._touch.on = true
	M._touch.fake_now = 100000
	RenderingServer.render_loop_enabled = DisplayServer.get_name() == "headless" or film
	match part:
		"film":
			await _film()
		"steps":
			await _steps()
		"walk":
			for c in M._arg("heroes").split(",") if M._arg("heroes") != "" else ["warrior", "mage", "demon"]:
				if lesson == "word":
					await _walk_word(c, "front", false)
					await _walk_word(c, "front", true)
					await _walk_word(c, "behind", true)
				else:
					await _walk_meld(c, false)
					await _walk_meld(c, true)
		"more":
			await _more()
		"pairs":
			await _pairs()
		"still":
			await _still()
		"screens":
			await _screens()
		"texts":
			_texts()
	print("SMITH %s %s: %d checks, %d wrong%s" % [lesson, part, n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


# --- where he stands ---

func _shut() -> void:
	if M.talk_up():
		M.talk.chosen = Callable()
		M.talk.close()
	if inv.visible:
		inv.toggle()


func _put_down(c: String, run_: Dictionary, talk: Dictionary, said: Dictionary) -> void:
	_shut()
	M.set_class(c, true)
	run_["cls"] = c
	Save.restore_run(M, run_)
	h = M.hero
	M.one_told = true
	M.portal = {"level": int(run_["cleared"]) + 1, "card": "pinewood", "deck": ["ward"], "last": "yard", "talk": talk}
	loot.offer = ""
	loot.offered = ""
	loot.points = 0
	M.talk_said = said
	M.guide.use_t = 0.0
	h.walked = 1000.0
	h.unhurt = true
	for w in loot.words.keys():
		loot.words[w] = 0
	_attacks({})


func _town() -> void:
	loot.derive()
	M._build("town", "start")
	M._arrived()
	await _frames(30)
	await _beside()


## Hero `c` home from level 1, nothing told him yet, no word his.
func _from_one(c: String, said := {}) -> void:
	_put_down(c, {"level": 6 if both else 2, "way": 2, "cleared": 1, "depth": 2, "oneLife": true, "ring": false, "asked": true}, {"met": true, "back": true, "life": true, "wheel": true}, said)
	loot.taught = false
	loot.word_tried = true
	await _town()


## Hero `c` home from the fifth level with the Meldstone, `dust` runedust, his first word on his first attack, the lessons before it had.
func _from_five(c: String, dust := 3, said := {"wordLesson": [1], "burnLesson": [1]}) -> void:
	_put_down(c, {"level": 8, "way": 6, "cleared": 5, "depth": 6, "oneLife": true, "ring": true, "asked": true, "meld": "stone"}, {"met": true, "trip": true, "wheel": true, "life": true, "big": 6}, said)
	loot.taught = true
	loot.word_tried = true
	loot.meld = "stone"
	loot.meld_taught = false
	loot.meld_gave = ""
	loot.gold = 0
	M.quest610.dust = dust
	_attacks({[0, "front"]: loot.first_word()})
	loot.words["heavy"] = 1
	await _town()


## The wordsmith used, and his talk tapped through till he asks.
func _till_he_asks() -> bool:
	await _use()
	for i in 6:
		if not M.talk_up() or M.talk._asks():
			break
		await _frames(12)
		await _tap(Vector2(300, 100))
		await _frames(4)
	await _frames(14)
	return M.talk_up() and M.talk._asks() and M.talk.choices == ["SHOW ME", "NOT NOW"]


## SHOW ME or NOT NOW pressed, and what he hands over come: the ring lit and the word his, the stone over its slab.
func _answer(i: int) -> void:
	await _choice(i)
	await _until(func(): return B.up() if i == 0 else not (M.town.word_on_its_way() or not M.town._given.is_empty()), 300)
	await _frames(4)


func _begin(c: String) -> bool:
	if lesson == "word":
		await _from_one(c)
	else:
		await _from_five(c)
	return await _till_he_asks()


## The step named `name_`, waited for; -1 not.
func _named(name_: String) -> bool:
	return await _asked(B.seq.find(name_) + 1)


func _touch_it(name_ := "") -> void:
	for q in B.parts():
		if q[0] == name_:
			await _tap(q[1].get_center() + B.position)
			return
	await _tap(B.thing().get_center() + B.position)


## Through it to step `k`, SHOW ME pressed; every step's first thing touched.
func _on_to(k: int) -> bool:
	await _answer(0)
	for i in range(1, k):
		if not await _asked(i):
			return false
		await _touch_it()
	return await _asked(k)


## The words of a line as they must be: every thing named.
func _said_well(lines: Array) -> Array:
	return lines.filter(func(l): return _vague_(str(l)))


func _vague_(l: String) -> bool:
	var u := " " + l.to_upper().replace(".", " ").replace(",", " ") + " "
	return [" IT ", " THIS ", " THESE ", " THAT ONE ", " GONE ", " USED UP "].any(func(w): return u.contains(w))


# --- the first word ---

func _walk_word(c: String, side: String, at6: bool) -> void:
	both = at6
	await _from_one(c)
	var w: String = loot.first_word()
	var nm: String = str(Words.word(w)["name"]).to_upper()
	var tag := "%s, %s" % [c, side + (" of two open" if at6 else ", the only one open")]
	_line(M.town.prompt[1] == "hear" and M.quest610.givers() == ["wordsmith"], "%s: home from level 1: the wordsmith's mark (%s)" % [tag, M.quest610.givers()])
	var asks: bool = await _till_he_asks()
	var want: Array = [str(TownTalk.list_of("wordsmith.trip")[0]["say"]), str(TownTalk.list_of("wordsmith.word")[0]["say"]).replace("{word}", nm)]
	if not _line(asks and M.talk.lines == want and not loot.ring_lit and int(loot.words.get(w, 0)) == 0 and not inv.visible, "%s: one talk of two panels, and he asks; the ring dark, no word yet: %s" % [tag, M.talk.lines if M.talk_up() else "-"]):
		return
	await _tap(Vector2(300, 100))
	await _frames(6)
	_line(M.talk_up() and not B.up(), "%s: a touch beside his buttons: he still asks" % tag)
	await _choice(0)
	var ring_first: bool = loot.ring_lit and M.town.word_on_its_way() and not B.up() and int(loot.words.get(w, 0)) == 0
	await _until(func(): return B.up(), 300)
	_line(ring_first and B.up() and B.phase == "give" and int(loot.words[w]) == 1, "%s: SHOW ME: the ring lit first, then the word comes and flies to the backpack" % tag)
	var lines: Array = []
	for k in range(1, B.seq.size() + 1):
		if not _line(await _asked(k), "%s: %s: \"%s\" / \"%s\"%s" % [tag, B._count(), B.line(), B.tells(), "" if B.boxes.is_empty() else " beside the slots: %s" % [B.boxes.map(func(b): return b[0])]]):
			return
		lines += [B.line(), B.tells()]
		await _tap(Vector2(12, M.get_viewport().get_visible_rect().size.y - 12))
		if B.step != k or B._flare <= 0.0:
			_line(false, "%s: a touch elsewhere at step %d" % [tag, k])
		if B.what() == "slot":
			_line(B.parts().size() == (2 if at6 else 1), "%s: %d slots lit" % [tag, B.parts().size()])
		if B.what() == "done":
			var L = h.loadout
			_line((L.fronts(0) if side == "front" else L.behinds(0)) == [w] and int(loot.words[w]) == 0 and M.talk_said.has("wordLesson") and loot.taught and B._names[1] == Words.skill_name(L.id(0), L.fronts(0), L.behinds(0)).to_upper(),
				"%s: set: %s IS NOW %s; damage per hit %s; %s" % [tag, B._names[0], B._names[1], B._hit_now, B._effect.left(60)])
		await _touch_it(side)
	await _frames(20)
	_line(_said_well(lines).is_empty(), "%s: every line names its thing %s" % [tag, _said_well(lines)])
	_line(not B.up() and not inv.visible and not M.get_tree().paused and M.is_home(M.place) and not loot.word_tried and M.quest610.givers().is_empty(), "%s: DONE: in town, nothing open, nobody else calls %s; the attack is still to be tried" % [tag, M.quest610.givers()])


# --- the first meld ---

func _walk_meld(c: String, back: bool) -> void:
	await _from_five(c)
	var two: Array = loot.meldstone_words()
	var made: String = Words.meld_of(two[0], two[1])
	var tag := "%s, %s" % [c, "both taken back" if back else "melded"]
	_line(M.town.prompt[1] == "meld" and M.quest610.givers() == ["wordsmith"], "%s: home with the Meldstone: the wordsmith's mark %s" % [tag, M.quest610.givers()])
	var had := two.map(func(w): return int(loot.words.get(w, 0)))
	var asks: bool = await _till_he_asks()
	if not _line(asks and TownTalk.list_of("wordsmith.meld").any(func(e): return e["say"] == M.talk.lines[0]) and M.talk.lines.size() == 1 and loot.meld == "stone" and two.map(func(w): return int(loot.words.get(w, 0))) == had,
			"%s: he asks; the stone still the hero's, nothing handed over yet: %s" % [tag, M.talk.lines if M.talk_up() else "-"]):
		return
	await _choice(0)
	_line(loot.meld == "open" and not M.town._given.is_empty() and not B.up(), "%s: SHOW ME: the stone goes to its slab first" % tag)
	await _until(func(): return B.up(), 300)
	_line(B.phase == "give" and two.map(func(w): return int(loot.words.get(w, 0))) == had.map(func(x): return x + 1), "%s: then %s and %s his, and fly" % [tag, two[0], two[1]])
	var lines: Array = []
	for k in range(1, 6):
		if not _line(await _asked(k), "%s: %s: \"%s\" / \"%s\"" % [tag, B._count(), B.line(), B.tells()]):
			return
		lines += [B.line(), B.tells() if B.what() != "next" else ""]
		if k == 1:
			_line(inv.visible and inv.wsmith == "meld", "%s: his page open on MELD by itself" % tag)
		await _tap(Vector2(12, M.get_viewport().get_visible_rect().size.y - 12))
		if B.step != k or B._flare <= 0.0:
			_line(false, "%s: a touch elsewhere at step %d" % [tag, k])
		if k == 4:
			_line(inv.meld_in == two and int(loot.words.get(made, 0)) == 0 and M.quest610.dust == 3, "%s: both in the stone, nothing melded yet" % tag)
		if k == 5:
			if back:
				_line(two.map(func(w): return int(loot.words.get(w, 0))) == had.map(func(x): return x + 1) and M.quest610.dust == 3 and int(loot.words.get(made, 0)) == 0, "%s: both runes his, the runedust too" % tag)
			else:
				_line(two.map(func(w): return int(loot.words.get(w, 0))) == had and int(loot.words.get(made, 0)) == 1 and M.quest610.dust == 3 - loot.meld_cost(), "%s: %s made, %d runedust left" % [tag, made, M.quest610.dust])
		await _touch_it("back" if back and k == 4 else "")
	await _frames(20)
	_line(_said_well(lines).is_empty(), "%s: every line names its thing %s" % [tag, _said_well(lines)])
	_line(not B.up() and not inv.visible and not M.get_tree().paused and inv.meld_in == [null, null] and M.talk_said.has("meldLesson") and M.quest610.givers().is_empty(), "%s: DONE: in town, nothing open, no mark %s" % [tag, M.quest610.givers()])
	await _beside()
	await _use()
	_line(inv.visible and inv.wsmith == "trade" and not M.talk_up(), "%s: used again: his page, as ever" % tag)
	inv.toggle()
	await _frames(4)


# --- the rest ---

func _count_of() -> Array:
	if lesson == "word":
		var set_ := 0
		for i in 3:
			set_ += (h.loadout.fronts(i) + h.loadout.behinds(i)).count(loot.first_word())
		return [int(loot.words.get(loot.first_word(), 0)) + set_]
	var two: Array = loot.meldstone_words()
	return [int(loot.words.get(two[0], 0)), int(loot.words.get(two[1], 0)), int(loot.words.get(Words.meld_of(two[0], two[1]), 0)), M.quest610.dust]


func _is_due() -> bool:
	return B.due(M)


func _next_level() -> void:
	loot.cleared += 1
	await _frames(4)


func _wants(i: int) -> bool:
	return M._arg("some") == "" or M._arg("some").split(",").has(str(i))


func _more() -> void:
	both = false
	var c := "warrior"
	var steps: int = 4 if lesson == "word" else 5
	var mark := "wordlesson" if lesson == "word" else "meldlesson"
	if _wants(1):
		# NOT NOW, three times
		var there: bool = await _begin(c)
		for k in 3:
			var asked: bool = there if k == 0 else await _till_he_asks()
			await _answer(1)
			await _frames(6)
			await _beside()
			var quiet: bool = not B.up() and not _is_due() and M.town.prompt[1] == "wordsmith" and M.quest610.givers().is_empty()
			var gifts := _count_of()
			await _next_level()
			_line(asked and quiet and _is_due() == (k < 2) and (k == 2 or M.town.prompt[1] == mark and M.quest610.givers() == ["wordsmith"]), "NOT NOW, time %d: no mark on this level (%s); the next level won: he %s; his: %s" % [k + 1, quiet,
				"asks again" if _is_due() else "asks no more", gifts])
		_line(_count_of() == ([1] if lesson == "word" else [1, 1, 0, 3]), "after the third what he had to give is the hero's all the same: %s" % [_count_of()])
	if _wants(2):
		# SKIP at every step
		for k in range(1, steps):
			await _begin(c)
			var there: bool = await _on_to(k)
			await _tap(B.skip_r.get_center() + B.position)
			await _frames(6)
			_line(there and not B.up() and not inv.visible and not M.get_tree().paused and not _is_due() and M.talk_said.has(B.DONE) and _count_of() == ([1] if lesson == "word" else [1, 1, 0, 3]) and inv.meld_in == [null, null],
				"SKIP at step %d: over, nothing open, what was given is his: %s" % [k, _count_of()])
	if _wants(3):
		# THE APP CLOSED AT EVERY STEP (before them: `still`)
		for k in range(1, steps + 1):
			await _begin(c)
			var there: bool = await _on_to(k)
			var had := _count_of()
			await _again()
			var due: bool = _is_due()
			if k == steps:
				_line(there and not due and _count_of() == had, "closed at step %d: done once, not asked again: %s" % [k, had])
				continue
			var to_end: bool = await _till_he_asks() and await _on_to(steps - 1)
			_line(there and due and to_end and _count_of() == had, "closed at step %d: he asks again, nothing lost, nothing given twice: %s, %s" % [k, had, _count_of()])
			B.touch("skip")
			await _frames(4)
	if _wants(4):
		await _others(c, mark)
	if _wants(5):
		await _hands(c)


func _others(c: String, mark: String) -> void:
	if lesson == "word":
		# THE PLAYER'S SECOND HERO: the word given as ever
		await _from_one("mage", {"wordLesson": [1]})
		await _use()
		await _frames(12)
		await _tap(Vector2(300, 100))
		await _until(func(): return inv.visible or M.talk_up(), 260)
		_line(inv.visible and inv._page == "attacks" and not M.talk_up() and int(loot.words["frost"]) == 1 and M.quest610.givers().is_empty(), "the player's second hero: no lesson; the word his, the inventory open on ATTACKS")
		inv.toggle()
		# AN OLDER HERO: asked once more when the rune of his first word lies in his bag and there is a slot for it
		_put_down("mage", {"level": 8, "way": 7, "cleared": 6, "depth": 7, "oneLife": true, "ring": true, "asked": true}, {"met": true, "trip": true, "wheel": true, "life": true, "big": 7}, {"burned": [1]})
		loot.taught = true
		loot.word_tried = true
		_attacks({[1, "front"]: "frost", [0, "front"]: "swift"})
		await _town()
		var none: bool = not _is_due()
		loot.words["frost"] = 1
		await _frames(4)
		_line(none and _is_due() and M.quest610.givers() == ["wordsmith"] and not loot.burn_tut_offered(), "an older hero: without a spare rune of his word not asked; with one: the wordsmith's mark, the armourer's waits")
		var through: bool = await _till_he_asks() and await _on_to(5)
		_line(through and B.seq.size() == 5 and h.loadout.behinds(0) == ["frost"] and h.loadout.fronts(1) == ["frost"], "the page's button first, then the slot behind, the only one open: %s IS NOW %s" % B._names)
		await _touch_it()
		await _frames(20)
		_line(not _is_due() and loot.burn_tut_offered() and M.quest610.givers() == ["armourer"], "and then the armourer's")
		# (the same, another word on the slot behind: nowhere to set it)
		M.talk_said.erase("wordLesson")
		loot.words["frost"] = 1
		_line(not _is_due(), "both slots of his first attack full: not asked")
		# PROMPTS OFF
		await _from_one(c)
		loot.taught = true
		_line(await _till_he_asks() and await _on_to(B.seq.size() - 1), "PROMPTS off: asked for, it is shown")
		B.touch("skip")
		await _frames(4)
		return
	# NO RUNEDUST
	await _from_five(c, 0)
	await _use()
	await _frames(140)
	_line(loot.meld == "open" and not M.talk_up() and not _is_due() and M.quest610.givers().is_empty() and _count_of() == [0, 0, 0, 0], "no runedust: the stone given, he does not ask yet, nothing handed over")
	M.quest610.dust = loot.meld_cost()
	await _frames(4)
	_line(_is_due() and M.town.prompt[1] == mark and await _till_he_asks(), "runedust enough: his mark, and he asks")
	M.talk.chosen = Callable()
	M.talk.close()
	# ONE AT A TIME: the armourer's still to come
	await _from_five(c, 3, {"wordLesson": [1]})
	await _use()
	await _frames(140)
	_line(not M.talk_up() and M.quest610.givers() == ["armourer"] and not _is_due(), "the armourer's lesson not had yet: only his mark, the wordsmith waits")
	M.talk_said["burnLesson"] = [1]
	await _frames(4)
	_line(_is_due() and M.quest610.givers() == ["wordsmith"], "had: the wordsmith's mark")
	# THE SECOND HERO
	await _from_five("mage", 3, {"wordLesson": [1], "burnLesson": [1], "meldLesson": [1]})
	await _use()
	await _frames(140)
	_line(not M.talk_up() and _count_of() == [1, 1, 0, 3] and M.quest610.givers().is_empty(), "the player's second hero: no lesson; the two words with the stone, as ever")
	# AN OLDER HERO, the stone given long ago, a meld made
	await _from_five("mage", 3)
	loot.meld = "open"
	loot.meld_taught = true
	loot.gold = 5000
	await _again()
	var g: String = loot.meld_gave
	_line(_is_due() and M.quest610.givers() == ["wordsmith"], "an older hero who has melded: asked once more (%s)" % g)
	_line(await _till_he_asks() and await _on_to(5) and _count_of()[2] == 1, "and shown it to the end, two runes handed over once: %s" % [_count_of()])
	await _touch_it()
	# WHAT HE WAS GIVEN, SOLD WHILE THE LESSON WAITS
	await _begin(c)
	await _on_to(1)
	loot.words["power"] = 0
	loot.words["heavy"] = 0
	await _again()
	_line(not _is_due() and M.quest610.givers().is_empty(), "closed at step 1, one of the two then sold: he does not ask, nothing is given twice")
	# PROMPTS OFF is as he stands here (loot.taught)


## (the picks: the hero's first word, the word beside it, what the two meld into)
const FIRSTS := {
	"warrior": ["power", "swift", "Onrush"], "ranger": ["poison", "precise", "Needle"], "mage": ["frost", "fire", "Scald"], "brawler": ["power", "twin", "Onslaught"],
	"tinkerer": ["lightning", "volatile", "Chain Reaction"], "demon": ["fire", "frenzied", "Fervor"], "necromancer": ["fire", "reaping", "Cinderbrood"], "assassin": ["poison", "culling", "Nightshade"],
	"cannoneer": ["fire", "volatile", "Powderkeg"], "gladiator": ["power", "precise", "Duelist"], "cleric": ["frost", "power", "Avalanche"], "spellslinger": ["lightning", "twin", "Forking"],
}


func _bag() -> Dictionary:
	var out := {}
	for w in loot.held():
		out[w] = int(loot.words[w])
	return out


func _pairs() -> void:
	for c in FIRSTS:
		var q: Array = FIRSTS[c]
		# (without the lesson: given with the stone, and said)
		await _from_five(c, 3, {"wordLesson": [1], "burnLesson": [1], "meldLesson": [1]})
		loot.words["heavy"] = 0
		await _use()
		await _frames(20)
		var said: Array = loot.msgs.map(func(m): return str(m["text"])).filter(func(t): return t.contains("two words"))
		_line(_bag() == {q[0]: 1, q[1]: 1} and not said.is_empty() and str(said[-1]) == str(loot.MELD_WORDS) % [str(Words.word(q[0])["name"]).to_upper(), str(Words.word(q[1])["name"]).to_upper()], "%s: with the stone %s: \"%s\"" % [c, _bag(), said[-1] if not said.is_empty() else "-"])
		# (with it: the pair, the meld shown, made)
		var there: bool = await _begin(c)
		loot.words["heavy"] = 0
		await _answer(0)
		var gave := _bag()
		var id: String = Words.meld_of(q[0], q[1])
		there = there and await _asked(1) and B.pair == [q[0], q[1]] and B.line().contains(str(Words.word(q[0])["name"]).to_upper())
		await _touch_it("")
		there = there and await _asked(2)
		await _touch_it("")
		there = there and await _asked(3)
		var shown: String = B.line()
		var on_stone: Array = inv.meld_in.duplicate()
		var tells: String = B.tells()
		await _touch_it("")
		there = there and await _asked(4)
		await _touch_it("")
		there = there and await _asked(5)
		var LW = preload("res://scripts/lesson_words.gd")
		_line(there and gave == {q[0]: 1, q[1]: 1} and str(Words.word(id)["name"]) == q[2] and shown.ends_with("MELD INTO " + str(q[2]).to_upper()) and on_stone == [q[0], q[1]] and _bag() == {id: 1} and B._made and LW.SAYS.has(id + " front") and LW.SAYS.has(id + " behind"),
			"%s: %s; the stone %s; made %s; \"%s\"" % [c, shown, on_stone, _bag(), tells])
		await _touch_it("")
		await _frames(6)
	# WHO HAS HAD TWO WORDS BEFORE: they are his, the lesson takes two he holds that meld
	for q in [["given", {"fire": 1, "frost": 1}, ["fire", "frost"]], ["old", {"fire": 1, "frost": 1}, ["fire", "frost"]], ["given", {"fire": 1, "poison": 2, "heavy": 1}, ["fire", "poison"]], ["given", {"power": 1, "fire": 1, "frost": 1}, ["power", "frost"]],
			["given", {"fire": 1}, []], ["given", {}, []], ["old", {"fire": 1}, ["power", "precise"]]]:
		await _from_five("gladiator")
		loot.meld = "open"
		loot.meld_taught = true
		loot.meld_gave = q[0]
		loot.gold = 5000
		loot.words["heavy"] = 0
		for w in q[1]:
			loot.words[w] = q[1][w]
		await _again()
		await _frames(4)
		var due: bool = _is_due()
		if q[2].is_empty():
			_line(not due and _bag() == q[1] and M.quest610.givers().is_empty(), "gladiator, %s, holding %s: not asked, nothing given" % [q[0], q[1]])
			continue
		var asks: bool = due and await _till_he_asks()
		await _choice(0)
		var new_one: bool = q[0] == "old" and q[1].size() == 1
		var want: Dictionary = q[1].duplicate()
		if new_one:
			want.merge({"power": 1, "precise": 1})
		asks = asks and await _asked(1) and B.pair[0] in q[2] and B.pair[1] in q[2] and _bag().hash() == want.hash() if not new_one else asks and await _asked(1) and B.pair == q[2] and _bag().size() == 3
		var began := _bag()
		var made: String = Words.meld_of(B.pair[0], B.pair[1])
		for k in range(1, 5):
			asks = asks and await _asked(k)
			await _touch_it("")
		asks = asks and await _asked(5)
		_line(asks and int(loot.words.get(made, 0)) == 1, "gladiator, %s, holding %s: asked; with %s in his bag the lesson takes %s, made %s" % [q[0], q[1], began, B.pair, made])
		await _touch_it("")
		await _frames(6)


## NOTHING OPENS BY ITSELF, and the app closed at each point before the steps.
func _still() -> void:
	var c := "warrior"
	var from := func() -> void:
		if lesson == "word":
			await _from_one(c)
		else:
			await _from_five(c)
	var had: Array = [0] if lesson == "word" else [0, 0, 0, 3]
	var full: Array = [1] if lesson == "word" else [1, 1, 0, 3]
	await from.call()
	var opened := 0
	for i in 300:
		await _frames(1)
		opened += int(M.talk_up() or inv.visible or B.up() or M.get_tree().paused or loot.ring_lit != (lesson == "meld") or loot.meld == "open")
	_line(opened == 0 and M.quest610.givers() == ["wordsmith"] and _count_of() == had, "ten seconds beside him, not used: nothing opens; his mark all the while")
	# (closed before the talk; between its panels; on the question; after SHOW ME, what he hands over on its way; after NOT NOW the same)
	for at in ["before", "panel", "question", "show", "not"]:
		await from.call()
		var asked := true
		match at:
			"panel":
				await _use()
				asked = M.talk_up() and (lesson == "meld" or not M.talk._asks())
			"question":
				asked = await _till_he_asks()
			"show", "not":
				asked = await _till_he_asks()
				await _choice(0 if at == "show" else 1)
				await _frames(40)
		await _again()
		var due: bool = M.quest610.givers() == ["wordsmith"]
		if at == "not":
			# (the word he still gets; the meld's question is answered for this level)
			if lesson == "word":
				await _use()
				await _until(func(): return int(loot.words.get(loot.first_word(), 0)) > 0, 300)
				await _frames(20)
			_line(asked and due == (lesson == "word") and not M.talk_up() and not inv.visible and _count_of() == ([1] if lesson == "word" else had) and M.quest610.givers().is_empty(), "closed after NOT NOW: not asked again on this level, nothing lost: %s" % [_count_of()])
			continue
		var to_end: bool = await _till_he_asks() and await _on_to(1)
		_line(asked and due and to_end and _count_of() == full, "closed %s: his mark, he asks, and the steps begin; given once: %s" % [{"before": "before his talk", "panel": "between the panels", "question": "on his question", "show": "after SHOW ME"}[at], _count_of()])
		B.touch("skip")
		await _frames(4)
	# USED AGAIN, OR GONE, while it is still on its way
	await from.call()
	await _till_he_asks()
	await _choice(0)
	await _frames(10)
	var asks_none: bool = M.town.prompt == ["", ""]
	M._touch.on = false
	Input.action_press("interact")
	await _frames(2)
	Input.action_release("interact")
	M._touch.on = true
	await _frames(10)
	var again: bool = not asks_none or M.talk_up() or inv.visible
	if lesson == "word":
		await _town()
		_line(not again and _count_of() == [1] and _is_due() and M.quest610.givers() == ["wordsmith"], "he goes before the word has come: it is his (%s), and the mark is there in town" % [_count_of()])
	else:
		await _until(func(): return B.up(), 300)
		_line(not again and B.up() and _count_of() == full, "used again while the stone flies: nothing; then the steps begin: %s" % [_count_of()])
		B.touch("skip")
		B.phase = "in"
		B.touch("skip")
		await _frames(4)
	# SKIP and Esc on the first panel lead to the question, not past it
	if lesson == "word":
		for way in ["skip", "esc"]:
			await from.call()
			await _use()
			if way == "skip":
				await _choice(1)
			else:
				M._touch.on = false
				Input.action_press("pause")
				await _frames(2)
				Input.action_release("pause")
				M._touch.on = true
			await _frames(6)
			_line(M.talk_up() and M.talk._asks() and not loot.ring_lit and not M.talk_said.has("word_no"), "%s on the first panel: his question" % way)
			M.talk.chosen = Callable()
			M.talk.close()


func _hands(c: String) -> void:
	# KEYS
	var steps: int = 4 if lesson == "word" else 5
	await _begin(c)
	M._touch.on = false
	for i in steps + 1:
		if i > 0:
			await _asked(i)
		await _frames(6)
		Input.action_press("interact")
		await _frames(2)
		Input.action_release("interact")
	await _frames(20)
	_line(not B.up() and M.talk_said.has(B.DONE) and _count_of() == ([1] if lesson == "word" else [0, 0, 1, 3 - loot.meld_cost()]) and M._mini.open == "" and not inv.visible, "with keys: E through to the end: %s" % [_count_of()])
	M._touch.on = true
	await _begin(c)
	await _on_to(2)
	M._touch.on = false
	Input.action_press("pause")
	await _frames(2)
	Input.action_release("pause")
	await _frames(10)
	_line(not B.up() and M._mini.open == "" and not inv.visible, "Esc at step 2: SKIP, no pause panel")
	M._touch.on = true
	# A CONTROLLER
	await _begin(c)
	var two: bool = await _on_to(2)
	M._pad.fake = {"axes": [0, 0, 0, 0, 0, 0], "buttons": ["A"]}
	await _frames(3)
	M._pad.fake = {"axes": [0, 0, 0, 0, 0, 0], "buttons": []}
	var three: bool = await _asked(3)
	M._pad.fake = {"axes": [0, 0, 0, 0, 0, 0], "buttons": ["B"]}
	await _frames(3)
	_line(two and three and not B.up() and not inv.visible, "with a controller: A goes on, B is SKIP")
	M._pad.fake = null
	M._touch.on = true
	await _frames(4)


## Every short text of the lessons (lesson_words.gd), its numbers those of the card, of a hero of level 2 (the words) and of level 8 (the melds): written out, held to the rules every text of the game is held to
## (say_rules.json), to its length, and to words no lesson says.
func _texts() -> void:
	var rules: Array = JSON.parse_string(FileAccess.get_file_as_string("res://scripts/say_rules.json"))["rules"]
	var LW = preload("res://scripts/lesson_words.gd")
	var seen := {}
	for c in HEROES:
		for meld in [false, true]:
			_put_down(c, {"level": 8 if meld else 2, "way": 6, "cleared": 5, "depth": 6, "oneLife": true, "ring": true, "asked": true}, {}, {})
			loot.derive()
			var two: Array = loot.meldstone_words()
			var w: String = Words.meld_of(two[0], two[1]) if meld else loot.first_word()
			for side in ["front", "behind"]:
				var was: Array = [h.loadout.front[0].duplicate(), h.loadout.behind[0].duplicate()]
				# (as the last card says it, and as the step before the word is set)
				var s: String = LW.says(M, w, side, true)
				var before: String = LW.with(w, side, s)
				var fails: Array = rules.filter(func(q): return RegEx.create_from_string("(?i)" + str(q[1])).search(s) != null or RegEx.create_from_string("(?i)" + str(q[1])).search(before) != null).map(func(q): return q[0])
				for no in ["Converts", "Apply", "increased", "Single Target", "{", "?", " -", " 0%"]:
					if s.contains(no):
						fails.append(no)
				# (no number that the card of the word, or of the two it is melded of, does not say)
				var said: String = LW.card(w, side)
				for x in RegEx.create_from_string("\\d+(?:\\.\\d+)?").search_all(s):
					if RegEx.create_from_string("(?<![\\d.])" + x.get_string().replace(".", "\\.") + "(?![\\d]|\\.\\d)").search(said) == null:
						fails.append("%s is not on the card" % x.get_string())
				if s.length() > 112 or s.count(". ") > 1:
					fails.append("long: %d" % s.length())
				if was != [h.loadout.front[0], h.loadout.behind[0]] or not LW.SAYS.has(w + " " + side):
					fails.append("his words moved, or none of its own")
				seen[w + side] = true
				_line(fails.is_empty(), "%s: %s: %s%s" % [c, Words.skill_name(h.loadout.id(0), [w] if side == "front" else [], [] if side == "front" else [w]).to_upper(), before, "" if fails.is_empty() else " %s" % [fails]])


# --- on this screen ---

## What is touched where a step has two things, the first time through and the second.
func _way(way: int) -> String:
	return ["", "back"][way] if lesson == "meld" else ["front", "behind"][way]


func _screens() -> void:
	var name_: String = M._arg("name")
	var told: Array = []
	S.ear = func(kind, ci, r, s, _n, _al, _c, _sh): if ci == B and kind == "text": told.append([r, s])
	for c in M._arg("heroes").split(",") if M._arg("heroes") != "" else ["mage", "demon"]:
		for way in 2:
			both = way == 1
			if not _line(await _begin(c), "%s, %s: he asks" % [name_, c]):
				continue
			# (`--held=fire,poison`: who had two words before)
			if M._arg("held") != "":
				loot.meld_gave = "given"
				for w in M._arg("held").split(","):
					loot.words[w] = 1
			await _snap("%s_%s_%d_asks" % [name_, c, way])
			await _answer(0)
			for k in range(1, B.seq.size() + 1):
				if not await _asked(k):
					_line(false, "%s, %s: step %d does not come" % [name_, c, k])
					break
				told.clear()
				await _frames(2)
				var last: bool = k == B.seq.size()
				var own: Array = [B.panel_r] if last else [B.plate] + (B.boxes.map(func(b): return b[1]) if lesson == "word" else [])
				var safe := Rect2(Vector2.ZERO, B.size)
				var lit: Array = B.holes()
				var faults: Array = []
				for q in told:
					if not (own + [B.skip_r]).any(func(b): return (b as Rect2).grow(1.0).encloses(q[0])):
						faults.append("outside: " + q[1])
				for i in told.size():
					for j in range(i + 1, told.size()):
						if told[i][1] != told[j][1] and (told[i][0] as Rect2).intersects(told[j][0]):
							faults.append("over one another: %s, %s" % [told[i][1], told[j][1]])
				for i in own.size():
					if not own[i].has_area() or not safe.encloses(own[i]):
						faults.append("box %d: %s in %s" % [i, own[i], safe])
					if not last and (lit.any(func(x): return x.intersects(own[i])) or B.skip_r.intersects(own[i])):
						faults.append("box %d on what is lit or on SKIP" % i)
					for j in range(i + 1, own.size()):
						if own[i].intersects(own[j]):
							faults.append("box %d on box %d" % [i, j])
				if not safe.encloses(B.thing()):
					faults.append("its thing %s" % B.thing())
				_line(faults.is_empty(), "%s, %s, %s: \"%s\"%s" % [name_, c, B._count(), B.line(), "" if faults.is_empty() else ": %s" % [faults]])
				B.ring_t = 0.72 * B.Light.ROUND
				await _snap("%s_%s_%d_%d" % [name_, c, way, k])
				await _touch_it(_way(way))
			await _frames(6)
	S.ear = Callable()


## The walking thumb at the left, held toward the wordsmith till he is `near` him.
func _thumb_walk(near: float) -> void:
	var view: Vector2 = M.get_viewport().get_visible_rect().size
	var at := Vector2(view.x * 0.16, view.y * 0.7)
	var e := InputEventScreenTouch.new()
	e.index = 5
	e.position = M.get_viewport().get_final_transform() * at
	e.pressed = true
	Input.parse_input_event(e)
	await _frames(2)
	for i in 300:
		if h.world.distance_to(_forge()) < near:
			break
		var d: Vector2 = _forge() - h.world
		var g := InputEventScreenDrag.new()
		g.index = 5
		g.position = M.get_viewport().get_final_transform() * (at + Iso.to_screen(d.x, d.y).normalized() * 70.0)
		Input.parse_input_event(g)
		await _frames(1)
	var u := InputEventScreenTouch.new()
	u.index = 5
	u.position = e.position
	u.pressed = false
	Input.parse_input_event(u)
	await _frames(2)


## (`--write-movie`) Both, one after the other, as an unhurried finger does them: a Demon home from level 1, a Mage home with the Meldstone.
func _film() -> void:
	var layer := CanvasLayer.new()
	layer.layer = 90
	_mark = _Marks.new()
	_mark.c = self
	_mark.process_mode = Node.PROCESS_MODE_ALWAYS
	layer.add_child(_mark)
	M.add_child(layer)
	for q in [["word", "demon", {"pack": 55, "rune": 60, "slot": 130, "done": 115}], ["meld", "mage", {"first": 60, "second": 55, "next": 115, "meld": 85, "done": 150}]]:
		lesson = q[0]
		B = M.word_lesson if lesson == "word" else M.meld_lesson
		RenderingServer.render_loop_enabled = false
		if lesson == "word":
			await _from_one(q[1])
		else:
			await _from_five(q[1])
		# (from the portal, as he comes home, to the wordsmith on his own feet)
		h.world = M._spot_near(_forge().lerp(Vector2(M.town.way_out.wheel.at.x, M.town.way_out.wheel.at.y), 0.72), 0.4, _forge())
		h._place()
		await _until(func(): return M._speech.talk_line.is_empty(), 300)
		await _frames(20)
		RenderingServer.render_loop_enabled = true
		print("SMITH film: the %s from frame %d" % [lesson, Engine.get_process_frames()])
		await _frames(40)
		await _thumb_walk(1.7)
		await _frames(24)
		await _hud_tap(M._hud._use_button)
		if lesson == "word":
			await _frames(110)
			await _tap(Vector2(300, 100))
		await _until(func(): return M.talk_up() and M.talk._asks(), 260)
		await _frames(100)
		await _answer(0)
		for k in range(1, 9):
			if k > B.seq.size():
				break
			await _asked(k)
			await _frames(int(q[2][B.what()]))
			await _touch_it()
		await _frames(24)
		_line(not B.up() and M.talk_said.has(B.DONE), "the film of the %s is through, frame %d" % [lesson, Engine.get_process_frames()])


func _steps() -> void:
	both = M._arg("both") == "1"
	var c: String = M._arg("cls") if M._arg("cls") != "" else ("demon" if lesson == "word" else "mage")
	for way in 2:
		_line(await _begin(c), "he asks")
		if way == 0:
			await _snap("0_asks")
		await _answer(0)
		if way == 0:
			await _frames(8)
			await _snap("0_given")
		for k in range(1, B.seq.size() + 1):
			_line(await _asked(k), "step %d: %s" % [k, B.line()])
			B.ring_t = 0.72 * B.Light.ROUND
			await _frames(6)
			if way == 0 or B.what() == "done":
				await _snap("%d%s" % [k, "" if way == 0 else "_other"])
			await _touch_it(["", "back"][way] if lesson == "meld" else ["front", "behind"][way if both else 0])
			if way == 0 and B.what() == "meld":
				await _until(func(): return B.step == 5)
				await _frames(30)
				await _snap("4_scene")
		await _frames(10)
